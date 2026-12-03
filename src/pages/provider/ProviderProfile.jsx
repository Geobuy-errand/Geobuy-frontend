import React, { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useUpdateProfileMutation } from '../../redux/services/providerApi'
import { useGetCurrentUserQuery } from '../../redux/services/authApi'
import { updateUser } from '../../redux/slices/authSlice'
import ServicePicker from '../../components/services/ServicePicker'
import { toast } from 'react-hot-toast'
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaSave } from 'react-icons/fa'
import CountryAddressFields from '../../components/forms/CountryAddressFields'

const ProviderProfile = () => {
  const { user, providerProfile } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const [updateProfile, { isLoading }] = useUpdateProfileMutation()
  const { data: me } = useGetCurrentUserQuery()

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
    address: {
      street: user?.address?.street || '',
      area: user?.address?.area || '',
      town: user?.address?.town || '',
      state: user?.address?.state || '',
      postcode: user?.address?.postcode || '',
    },
    about: providerProfile?.about || '',
    serviceCategories: user?.serviceCategories || [],
    serviceRadius: user?.serviceArea?.radius || '',
  })

  // Load the latest saved services/about once (the stored login copy can be stale)
  const loaded = useRef(false)
  useEffect(() => {
    if (loaded.current || !me?.user) return
    loaded.current = true
    const services = me.user.serviceCategories?.length ? me.user.serviceCategories : me.providerProfile?.serviceCategories || []
    setFormData((prev) => ({
      ...prev,
      about: me.providerProfile?.about ?? prev.about,
      serviceCategories: services,
      serviceRadius: me.user.serviceArea?.radius || me.providerProfile?.maxDistance || prev.serviceRadius,
    }))
  }, [me])

  useEffect(() => {
    if (window.location.hash === '#services') {
      setTimeout(() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' }), 300)
    }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name.includes('.')) {
      const [parent, child] = name.split('.')
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.serviceCategories.length) {
      toast.error('Choose at least one service you offer — this is how customers find you')
      document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    try {
      const res = await updateProfile(formData).unwrap()
      if (res?.user) dispatch(updateUser(res.user))
      toast.success('Profile updated successfully')
    } catch (error) {
      toast.error(error.data?.message || 'Failed to update profile')
    }
  }

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold text-text mb-6">Profile</h1>

      <div className="card max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-light mb-1">
              Full Name
            </label>
            <div className="relative">
              <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-text-lighter" />
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="input-field pl-10"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-light mb-1">
              Email
            </label>
            <div className="relative">
              <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-text-lighter" />
              <input
                type="email"
                value={user?.email}
                className="input-field pl-10 bg-gray-50"
                disabled
              />
            </div>
            <p className="text-xs text-text-lighter mt-1">Email cannot be changed</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-light mb-1">
              Phone Number
            </label>
            <div className="relative">
              <FaPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-text-lighter" />
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                className="input-field pl-10"
                required
              />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h3 className="text-lg font-semibold text-text mb-3">Address</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <CountryAddressFields country={user?.country || 'GB'} address={formData.address} onChange={handleChange} required={false} />
              </div>
            </div>
          </div>

          <div id="services" className="border-t border-gray-100 pt-4">
            <h3 className="text-lg font-semibold text-text mb-1">Services you offer</h3>
            <p className="text-sm text-text-light mb-3">Customers find you by these when they search.</p>
            <ServicePicker
              value={formData.serviceCategories}
              onChange={(serviceCategories) => setFormData((prev) => ({ ...prev, serviceCategories }))}
            />
            <div className="mt-4 max-w-xs">
              <label className="block text-sm font-medium text-text-light mb-1">
                How far will you travel? ({user?.country === 'NG' ? 'km' : 'miles'})
              </label>
              <input
                type="number"
                min="1"
                max="200"
                name="serviceRadius"
                data-testid="service-radius"
                value={formData.serviceRadius}
                onChange={handleChange}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-light mb-1">
              About Me
            </label>
            <textarea
              name="about"
              value={formData.about}
              onChange={handleChange}
              rows="4"
              className="input-field resize-none"
              placeholder="Tell customers about yourself and your experience..."
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn-primary flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <FaSave />
            <span>{isLoading ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </form>
      </div>
    </div>
  )
}

export default ProviderProfile